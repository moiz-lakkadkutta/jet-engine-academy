// harness: node h.js <tag> <w> <h> <theme> [mode]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const THREE_DIR = '/tmp/cwork/node_modules/three';
const BASE = 'file:///home/user/jet-engine-academy/modules/03-cycle-and-performance/index.html';
const OUT = '/tmp/cwork/shots3/h/';
const W = ms => new Promise(r => setTimeout(r, ms));
const [tag, w0, h0, theme, mode] = process.argv.slice(2);
const IDS = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c12', 'c7', 'c8', 'c9', 'c10', 'c11', 'c13'];
const TABS = ['lab', 'lab-ts', 'lab-tradeoffs', 'lab-map', 'lab-mission', 'lab-detective'];
const res = []; const errs = [];
function PROBE() {
  const q = s => document.querySelector(s), vw = innerWidth, vh = innerHeight, out = {};
  const R = e => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; };
  const vis = e => { if (!e) return false; let n = e; while (n && n.nodeType === 1) { const cs = getComputedStyle(n); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.05) return false; n = n.parentElement; } const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1; };
  const a = q('#app'); out.cls = a.className; out.hash = location.hash;
  out.scroll = {}; [['win', { scrollLeft: scrollX, scrollTop: scrollY }], ['html', document.documentElement], ['body', document.body], ['app', a], ['stage', q('#stage')], ['sheet', q('#sheet')], ['chips', q('#chips')], ['labPanel', q('#labPanel')]].forEach(([k, e]) => { if (e && (e.scrollLeft || e.scrollTop)) out.scroll[k] = [e.scrollLeft, e.scrollTop]; });
  out.rect = { app: R(a), stage: R(q('#stage')), gl: R(q('#gl')), sheet: vis(q('#sheet')) ? R(q('#sheet')) : null, lab: vis(q('#labPanel')) ? R(q('#labPanel')) : null };
  const C = window.__cyc, GL = C.GL; out.glon = !!GL.on; out.glvis = vis(q('#gl')); out.secvis = vis(q('#sec')) && q('#sec').innerHTML.length;
  try { const g = GL.r && GL.r.getContext(); out.renderer = g ? (g.getParameter(g.VERSION) + ' | ' + (g.getExtension('WEBGL_debug_renderer_info') ? g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL) : '?')) : null; out.lost = g ? g.isContextLost() : null; out.comp = !!GL.comp; out.calls = GL.r ? GL.r.info.render.calls : null; out.tris = GL.r ? GL.r.info.render.triangles : null; } catch (e) { out.renderer = 'ERR ' + e.message; }
  try { out.er = GL.on ? C.engRect() : null; out.safe = C.safe(); } catch (e) { out.er = 'ERR ' + e.message; }
  out.scene = C.state.scene; out.mode = C.state.mode;
  // boxes
  const boxes = [];
  const add = (name, e) => { if (vis(e)) boxes.push({ name, r: R(e) }); };
  document.querySelectorAll('#chips .chip3').forEach(b => { if (!vis(b)) return; add('chip' + b.dataset.s, b.querySelector('.cn')); const rd = b.querySelector('.rd'); if (vis(rd)) add('rd' + b.dataset.s, rd); });
  document.querySelectorAll('#ros > *').forEach((e, i) => add('ro' + i, e));
  ['#budget', '#desk', '#tools', '#top .backl', '#top .ttl', '#top #labBack', '#top .top-r', '#topro', '#msg', '#hudTip', '#chipStrip', '#chipTip', '#flatNote', '#hl1', '#hl2', '#heroDock .insight', '#heroDock .hctl', '#heroDock #tsro', '#heroDock #coach', '#labPanel', '#sheet', '.grab'].forEach(s => add(s, q(s)));
  out.boxes = boxes;
  const ov = []; const pairSkip = (x, y) => (x.name === '#sheet' && y.name === '.grab') || (x.name === '.grab' && y.name === '#sheet') || (x.name.startsWith('chip') && y.name === 'rd' + x.name.slice(4)) || (y.name.startsWith('chip') && x.name === 'rd' + y.name.slice(4)) || (x.name==='#top .top-r'&&y.name==='#tools')&&false;
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const A = boxes[i].r, B = boxes[j].r; const ox = Math.min(A[2], B[2]) - Math.max(A[0], B[0]), oy = Math.min(A[3], B[3]) - Math.max(A[1], B[1]); if (ox > 3 && oy > 3 && !pairSkip(boxes[i], boxes[j])) ov.push(boxes[i].name + ' x ' + boxes[j].name + ' ' + ox + 'x' + oy); }
  out.ov = ov;
  const off = []; boxes.forEach(b => { if (b.r[0] < -1 || b.r[1] < -1 || b.r[2] > vw + 1 || b.r[3] > vh + 1) off.push(b.name + ' ' + b.r.join(',')); }); out.off = off;
  // engine vs covering panels
  if (out.er && out.er.x0 != null) { const sr = out.rect.stage; const E = [sr[0] + out.er.x0, sr[1] + out.er.y0, sr[0] + out.er.x1, sr[1] + out.er.y1]; out.E = E.map(Math.round); out.eov = boxes.filter(b => !/^chip|^rd|grab/.test(b.name)).map(b => { const ox = Math.min(E[2], b.r[2]) - Math.max(E[0], b.r[0]), oy = Math.min(E[3], b.r[3]) - Math.max(E[1], b.r[1]); return ox > 6 && oy > 6 ? b.name + ' ' + Math.round(ox) + 'x' + Math.round(oy) : null; }).filter(Boolean);
    out.chipAtt = boxes.filter(b => /^chip/.test(b.name)).map(b => { const cx = (b.r[0] + b.r[2]) / 2, cy = (b.r[1] + b.r[3]) / 2; const dx = cx < E[0] ? E[0] - cx : cx > E[2] ? cx - E[2] : 0, dy = cy < E[1] ? E[1] - cy : cy > E[3] ? cy - E[3] : 0; return b.name + ':' + Math.round(dx) + ',' + Math.round(dy); }); }
  out.docW = document.documentElement.scrollWidth; out.vw = vw; out.vh = vh;
  const shb = q(a.classList.contains('lab') ? '#lbody' : '#shb'); if (shb) out.shbOvf = shb.scrollWidth - shb.clientWidth;
  out.errlog = C.report();
  return out;
}
(async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const mc = { v: 1, level: 'all', theme, hudTip: 1 };
  const mkctx = async (w, h, storage, extra) => {
    const ctx = await browser.newContext(Object.assign({ viewport: { width: w, height: h }, deviceScaleFactor: 1, colorScheme: theme === 'dark' ? 'dark' : 'light' }, extra || {}));
    await ctx.addInitScript(s => { if (!sessionStorage.getItem('__seeded')) { for (const k in s) localStorage.setItem(k, s[k]); sessionStorage.setItem('__seeded', '1'); } }, storage);
    const page = await ctx.newPage();
    page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text().slice(0, 300)); });
    page.on('pageerror', e => errs.push('pageerror: ' + e.message));
    await page.route('https://cdn.jsdelivr.net/**', r => { const u = new URL(r.request().url()); const p = u.pathname.replace('/npm/three@0.147.0/', ''); const f = path.join(THREE_DIR, p); if (fs.existsSync(f)) return r.fulfill({ status: 200, contentType: 'application/javascript', body: fs.readFileSync(f) }); return r.abort(); });
    await page.route('https://fonts.googleapis.com/**', r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
    await page.route('https://fonts.gstatic.com/**', r => r.abort());
    return { ctx, page };
  };
  const snap = async (page, name, shot = true) => { let p; try { p = await page.evaluate(PROBE); } catch (e) { p = { evalErr: e.message }; } p.name = name; res.push(p); if (shot) await page.screenshot({ path: OUT + tag + '-' + name + '.png' }); const flags = []; if (!p.glon) flags.push('NOGL'); if (p.scroll && Object.keys(p.scroll).length) flags.push('SCROLL ' + JSON.stringify(p.scroll)); if (p.ov && p.ov.length) flags.push('OV ' + p.ov.join('; ')); if (p.off && p.off.length) flags.push('OFF ' + p.off.join('; ')); if (p.eov && p.eov.length) flags.push('ENG-UNDER ' + p.eov.join('; ')); if (p.docW > p.vw + 1) flags.push('DOCW ' + p.docW); if (p.shbOvf > 1) flags.push('SHBOVF ' + p.shbOvf); if (p.errlog && p.errlog.length) flags.push('ERRLOG ' + p.errlog.slice(-2).join('|')); if (p.lost) flags.push('CTXLOST'); console.log(tag, name, p.scene, 'E=' + (p.E || '-'), flags.join(' || ')); return p; };
  const go = async (page, h, wait = 1300) => { await page.evaluate(x => { location.hash = x; }, h); await W(wait); };
  const w = +w0, h = +h0;
  if (!mode || mode === 'main') {
    // 1. hero
    let { ctx, page } = await mkctx(w, h, { 'jet-mod-c': JSON.stringify(mc) });
    await page.goto(BASE, { waitUntil: 'load' }); await W(1200); await snap(page, 'hero-t1'); await W(5200); await snap(page, 'hero-t6');
    const setH = async v => { await page.evaluate(v => { const i = document.getElementById('sl-BPR-h'); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }, v); await W(1800); };
    for (const v of [0.6, 3, 8, 11, 15]) { await setH(v); await snap(page, 'hero-bpr' + v); }
    await page.click('#heroGo'); await W(1800); await snap(page, 'after-hero-c1');
    // 2. home + concept engine scenes
    await go(page, 'home'); await snap(page, 'home');
    for (const id of IDS) { await go(page, id + '-engine', 1500); await snap(page, id + '-engine'); }
    for (const id of ['c1', 'c3', 'c7', 'c8', 'c13']) { await go(page, id + '-intuition', 1400); await snap(page, id + '-intuition'); }
    await go(page, 'c2-maths', 1400); await snap(page, 'c2-maths');
    await go(page, 'c1-check', 1200); await snap(page, 'c1-check');
    // 3. toggles on c3-engine
    await go(page, 'c3-engine', 1500);
    const toolVis = async id => page.evaluate(id => { const b = document.getElementById(id); return b && getComputedStyle(b).display !== 'none' && b.getBoundingClientRect().width > 0; }, id);
    await page.click('#heatBtn'); await W(900); await snap(page, 'c3-heat-off'); await page.click('#heatBtn'); await W(500);
    if (await toolVis('forceBtn')) { await page.click('#forceBtn'); await W(900); await snap(page, 'c3-forces-on'); await page.click('#forceBtn'); await W(300); } else console.log(tag, 'forceBtn hidden');
    // orbit + zoom
    const gr = await page.evaluate(() => { const s = window.__cyc.safe(); const r = document.getElementById('stage').getBoundingClientRect(); return { x: r.left + s.x + s.w / 2, y: r.top + s.y + s.h / 2 }; });
    await page.mouse.move(gr.x, gr.y); await page.mouse.down(); await page.mouse.move(gr.x + 120, gr.y - 40, { steps: 8 }); await page.mouse.up(); await W(900); await snap(page, 'c3-orbit');
    await page.mouse.wheel(0, -600); await W(900); await snap(page, 'c3-zoom-in'); await page.mouse.wheel(0, 1500); await W(900); await snap(page, 'c3-zoom-out');
    if (await toolVis('viewBtn')) { await page.click('#viewBtn'); await W(1400); await snap(page, 'c3-reset'); } else console.log(tag, 'viewBtn hidden');
    // chip click/pin + focus each chip
    const chipSel = await page.evaluate(() => { const b = [...document.querySelectorAll('#chips .chip3')].find(b => !b.classList.contains('hide')); return b ? b.dataset.s : null; });
    if (chipSel) { await page.click(`#chips .chip3[data-s="${chipSel}"]`, { force: true }).catch(e => console.log('chip click fail', e.message.slice(0, 80))); await W(700); await snap(page, 'c3-chip-pinned'); }
    await page.evaluate(() => { document.querySelectorAll('#chips .chip3').forEach(b => { try { b.focus(); } catch (e) { } }); }); await W(300); await snap(page, 'c3-chips-focused', false);
    // tab through 40 focusables
    for (let i = 0; i < 40; i++) await page.keyboard.press('Tab'); await W(300); await snap(page, 'c3-after-tabs', false);
    // 4. lab tabs
    for (const t of TABS) { await go(page, t, 1600); await snap(page, t); }
    // lab engine: every toggle/seg
    await go(page, 'lab', 1400);
    const labBtns = await page.evaluate(() => [...document.querySelectorAll('#lbody button')].map(b => (b.className + '|' + (b.dataset.k || b.dataset.v || b.dataset.m || '') + '|' + b.textContent.trim().slice(0, 24))));
    console.log(tag, 'LABBTNS', JSON.stringify(labBtns));
    // fly mode
    const fly = await page.evaluate(() => { const b = [...document.querySelectorAll('#lbody button')].find(b => /fly/i.test(b.textContent)); if (b) { b.click(); return b.textContent; } return null; }); await W(1500); await snap(page, 'lab-fly');
    // presets
    const np = await page.evaluate(() => document.querySelectorAll('#lbody .seg button, #lbody [data-ps]').length);
    for (const nm of ['LEAP', 'F414', 'fighter', 'J79', 'turbojet', 'GE9X', 'GTF']) { const ok = await page.evaluate(nm => { const b = [...document.querySelectorAll('#lbody button')].find(b => new RegExp(nm, 'i').test(b.textContent)); if (b) { b.click(); return b.textContent.trim(); } return null; }, nm); if (ok) { await W(1500); await snap(page, 'lab-preset-' + nm); } }
    // slam accel in map lab
    await go(page, 'lab-map', 1600);
    await page.click('#lbody .slam'); await W(600); await snap(page, 'lab-map-slam-0.6s'); await W(1500); await snap(page, 'lab-map-slam-2s'); await W(3500); await snap(page, 'lab-map-slam-5.5s');
    const lim = await page.$('#lbody .toggle.lim'); if (lim) { await lim.click(); await W(300); await page.click('#lbody .slam'); await W(2500); await snap(page, 'lab-map-slam-lim-2.5s'); await W(5000); await snap(page, 'lab-map-slam-lim-7.5s'); }
    for (const b of ['.dec', '.res']) { const e = await page.$('#lbody ' + b); if (e) { await e.click(); await W(2500); await snap(page, 'lab-map' + b.replace('.', '-')); } }
    // c10 sheet slam
    await go(page, 'c10-try', 1500); await page.evaluate(() => { const b = document.querySelector('#shb .slam'); if (b) { b.scrollIntoView({ block: 'center' }); b.click(); } }); await W(1500); await snap(page, 'c10-try-slam');
    // detective
    await go(page, 'lab-detective', 1500); await page.evaluate(() => { const c = document.querySelector('#lbody .dn .chip[data-i="2"]'); c && c.click(); }); await W(600); await page.evaluate(() => { const o = document.querySelector('#lbody .opt[data-p]'); o && o.click(); }); await W(900); await snap(page, 'lab-detective-picked');
    // 5. theme switch live on c6-engine and lab
    await go(page, 'c6-engine', 1500); await page.click('#themeBtn'); await W(1200); await snap(page, 'c6-theme-switched'); 
    await go(page, 'lab-ts', 1500); await snap(page, 'lab-ts-theme-switched'); await page.click('#themeBtn'); await W(900);
    await ctx.close();
  }
  if (mode === 'resize') {
    let { ctx, page } = await mkctx(1280, 800, { 'jet-mod-c': JSON.stringify(Object.assign({ intro: 1 }, mc)) });
    await page.goto(BASE + '#c3-engine', { waitUntil: 'load' }); await W(3000);
    const SZ = [[1280, 800], [820, 900], [390, 844], [844, 390], [1280, 800], [390, 844], [1024, 768], [844, 390], [820, 900], [667, 375], [360, 740], [1280, 800]];
    for (const v of ['c3-engine', 'c7-engine', 'lab-map', 'lab', 'home']) { await go(page, v, 1500); for (const [a, b] of SZ) { await page.setViewportSize({ width: a, height: b }); await W(1400); await snap(page, 'rs-' + v + '-' + a + 'x' + b); } }
    await ctx.close();
    // hero resize
    ({ ctx, page } = await mkctx(1280, 800, { 'jet-mod-c': JSON.stringify(mc) }));
    await page.goto(BASE, { waitUntil: 'load' }); await W(6500);
    for (const [a, b] of [[1280, 800], [390, 844], [844, 390], [820, 900], [1280, 800]]) { await page.setViewportSize({ width: a, height: b }); await W(1500); await snap(page, 'rs-hero-' + a + 'x' + b); }
    await ctx.close();
  }
  fs.writeFileSync('/tmp/cwork/shots3/h/res-' + tag + '.json', JSON.stringify({ res, errs }, null, 1));
  console.log(tag, 'ERRS', errs.length, [...new Set(errs)].slice(0, 12).join('\n   '));
  const r0 = res.find(r => r.renderer); console.log(tag, 'RENDERER', r0 && r0.renderer, 'comp', r0 && r0.comp);
  await browser.close();
})();
