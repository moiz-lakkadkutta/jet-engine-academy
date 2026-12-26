// f1's fan in 3D (fun/fan3d.js), on the built unit page: the speeds against πDN ÷ 60 worked here from the reference
// numbers, turning, pinching, tapping, the same by buttons and keys, the drawing kept without WebGL or three.js, reduced
// motion, and nothing drawn while the panel is closed, stopped or out of sight. At step 14 one blade, cut from hub to tip, with
// the air's triangle worked here again. On short screens and at 200 % zoom the fan stays in view beside its controls.
//   node modules/00-foundations/lessons/f1/test/fan3d.mjs [--plant <name>]
// --plant puts one fault into the page (PLANTS below); the run must then fail. three.js comes from tools/qa/vendor-cache
// when it is there, else from its CDN. Headless Chrome draws with SwiftShader: a phone's own frame time is not tested here.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '../../../../../tools/qa/node_modules/playwright/index.mjs';
const ROOT = fileURLToPath(new URL('../../../../../', import.meta.url)), PAGE = ROOT + 'modules/00-foundations/units/f1.html';
const PLANTS = {
  speed: ['TAU * r * rpm / F.A.S_PER_MIN;', 'Math.PI * r * rpm / F.A.S_PER_MIN;'],   // the radius taken for the diameter
  scroll: ['touch-action:none;user-select:none', 'touch-action:auto;user-select:none'],   // the page takes the finger from the fan
  pinch: ['gap() / was', 'was / gap()'],
  runs: ['if (moving()) raf = requestAnimationFrame(frame); else tPrev = 0;', 'raf = requestAnimationFrame(frame);'],
  below: ['.f3d-say{display:grid', '.f3d-say{position:fixed;bottom:0;display:grid'],   // the answer to a tap at the foot of the panel
  angle: ['Math.atan(U / F.Cx)', 'Math.atan(F.Cx / U)'],   // measured from the wrong side
  arrow: ['[P1, foot], [O, P1]]', '[foot, P1], [O, P1]]'],   // U drawn against the blade's movement
  last: ['P.fan, P.units, P.end', 'P.fan, P.units'],   // no 3D at the step on twist
  away: ['.f3d-fix{position:sticky', '.f3d-fix{position:static'],   // the fan scrolls out of sight
  nogl: ['if (!webgl()) return false;', '']
};
const plant = process.argv.includes('--plant') ? process.argv[process.argv.indexOf('--plant') + 1] : '';
let html = fs.readFileSync(PAGE, 'utf8');
if (plant) { const p = PLANTS[plant]; if (!p || html.split(p[0]).length !== 2) { console.log('FAIL no such place for the fault ' + plant); process.exit(1); } html = html.replace(p[0], () => p[1]); }
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const near = (a, b, e) => Math.abs(a - b) <= e;

const VC = ROOT + 'tools/qa/vendor-cache/', cached = {};
if (fs.existsSync(VC)) for (const n of fs.readdirSync(VC).filter(n => /^[0-9a-f]{32}\.json$/.test(n))) { const m = JSON.parse(fs.readFileSync(VC + n)); if (/three@0\.147\.0/.test(m.url || '')) cached[m.url] = VC + n.replace('.json', '.bin'); }
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), errs = [];
const VP = { 390: { width: 390, height: 844 }, 1280: { width: 1280, height: 800 } }[process.env.QA_VIEWPORT || '1280'], phone = VP.width < 600;
const open = async ({ step = 8, cdn = true, init, ...o } = {}) => {
  const ctx = await b.newContext({ viewport: VP, hasTouch: phone, ...o }), pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(e.message)); pg.asked = [];
  if (init) await pg.addInitScript(init);
  await ctx.route(u => /fonts\.(googleapis|gstatic)/.test(u.href), r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await ctx.route(/cdn\.jsdelivr\.net/, r => { const u = r.request().url(); pg.asked.push(u); if (!cdn) return r.abort(); return cached[u] ? r.fulfill({ status: 200, contentType: 'application/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(cached[u]) }) : r.continue(); });
  await ctx.route(u => u.protocol === 'file:' && u.pathname.endsWith('/units/f1.html'), r => r.fulfill({ status: 200, contentType: 'text/html', body: html }));
  await pg.goto('file://' + PAGE + '?mute=1#watch&step=' + step); return pg; };
const S = pg => pg.evaluate(() => { const s = window.F1Fan3D.state(); delete s.ms; return s; });
const drawn = (pg, n = 1) => pg.waitForFunction(k => window.F1Fan3D.state().frames >= k, n, { timeout: 40000 });
const go = async (pg, n) => { await pg.evaluate(k => __lesson.go(k - 1), n); await pg.waitForTimeout(250); };
const three = pg => pg.waitForSelector('.f3d-open:not([hidden])', { timeout: 40000 });
const drag = async (pg, dx, dy) => { const r = await pg.locator('.f3d-view').boundingBox(), x = r.x + r.width / 2, y = r.y + r.height / 2; await pg.mouse.move(x, y); await pg.mouse.down(); await pg.mouse.move(x + dx / 2, y + dy / 2); await pg.mouse.move(x + dx, y + dy); await pg.mouse.up(); };

/* ---------- a learner's way through it ---------- */
const main = async () => {
  const pg = await open({ step: 7 });
  await pg.waitForTimeout(400);
  ok(pg.asked.length === 0 && !await pg.locator('.f3d-open:visible').count(), 'before the tip-speed step: no button, and three.js is not asked for');
  await go(pg, 8); await three(pg);
  ok(await pg.locator('#u-ws .pic svg').count() === 1, 'step 8 keeps its drawing beside the button');
  const clear = await pg.evaluate(() => { const a = document.querySelector('.f3d-open').getBoundingClientRect(); return [...document.querySelectorAll('#eq > *, #u-ws .pic svg text, #u-chap')].filter(e => { const g = document.createRange(); g.selectNodeContents(e); return [...g.getClientRects()].some(r => r.width && r.right > a.left && r.left < a.right && r.bottom > a.top && r.top < a.bottom); }).map(e => e.textContent); });
  ok(!clear.length, 'the button lies on no words: ' + clear.join(' | '));
  await go(pg, 9); ok(!await pg.locator('.f3d-open:visible').count(), 'step 9: no button'); await go(pg, 11); ok(await pg.locator('.f3d-open:visible').count() === 1, 'step 11, the tip speed again: the button'); await go(pg, 8);
  await pg.click('.f3d-open'); await drawn(pg, 2);
  let s = await S(pg); ok(s.open && s.running && s.calls <= 8 && s.tris < 60000, `open, turning, light to draw (${s.calls} draw calls, ${s.tris} triangles)`);
  const lit = await pg.locator('.f3d-view').screenshot().then(x => x.length); ok(lit > 15000, 'the fan is on the screen, not an empty stage (' + lit + ' bytes)');
  ok(await pg.evaluate(() => getComputedStyle(document.querySelector('.f3d-view')).touchAction) === 'none' && await pg.evaluate(() => getComputedStyle(document.querySelector('.f3d')).overflowY) === 'auto', 'a finger on the fan turns it; beside it the panel scrolls');
  ok(await pg.evaluate(p => document.querySelector('#u-sheet').inert === p && document.querySelector('#u-stage').inert, phone), phone ? 'phone: what lies under the panel is out of reach' : 'desktop: the sheet stays in use');
  const small = await pg.evaluate(() => [...document.querySelectorAll('.f3d button, .f3d input')].filter(e => e.offsetParent).filter(e => { const r = e.getBoundingClientRect(); return r.height < 44 || r.width < 44; }).length); ok(!small, 'every control is 44 px');
  ok(await pg.evaluate(() => { const e = document.querySelector('.f3d'); return e.scrollWidth <= e.clientWidth; }), 'nothing runs off the side');

  /* the numbers, worked here: D and N1 from the reference, sound from √(γRT) of the standard day */
  const D = ref['esn011.design.fanD'].value, N1 = ref['esn011.takeoff.N1'].value;
  ok(await pg.locator('#f3d-r').getAttribute('max') === String(N1), 'the slider ends at take-off N1');
  for (const n of [0, 1000, 2300, 2320, N1]) { await pg.locator('#f3d-r').fill(String(n)); const t = await pg.innerText('.f3d-u'), snd = await pg.innerText('.f3d-snd'), v = Math.PI * D * n / 60;
    ok(t === v.toFixed(1) + ' m/s', `${n} rpm: tip ${t}, worked ${v.toFixed(1)}`); ok(n === 0 ? /stands still/.test(snd) : /^Faster/.test(snd) === v > 340.3, `${n} rpm: "${snd}"`); }

  /* stop, then turn, zoom, tap, by hand and by the buttons and keys */
  await pg.click('.f3d-spin'); await pg.waitForFunction(() => !window.F1Fan3D.state().running, null, { timeout: 10000 }).catch(() => {}); s = await S(pg); await pg.waitForTimeout(500);   // the last frame may take a while on a busy computer
  ok(!s.running && !(await S(pg)).running && (await S(pg)).frames === s.frames, 'stopped: nothing is drawn while nothing moves');
  await drag(pg, 80, 30); const t = await S(pg); ok(t.v.az !== s.v.az && t.v.pol !== s.v.pol && t.blade === null, 'a drag turns the fan and picks no blade'); ok((t.v.az < s.v.az) && (t.v.pol < s.v.pol), 'it follows the finger: right turns its front right, down tips its top nearer');
  await drag(pg, 0, 4000); ok((await S(pg)).v.pol === 38, 'it never turns over');
  await pg.click('[data-t=reset]'); ok(JSON.stringify((await S(pg)).v) === JSON.stringify(s.v), 'the reset button goes back');
  const r = await pg.locator('.f3d-view').boundingBox(), X = r.x + r.width / 2, Y = r.y + r.height / 2, q = Math.min(r.width, r.height);
  await pg.mouse.click(X, Y - q * .3); s = await S(pg); ok(s.blade !== null && s.tapR > .5 && s.tapR < 1.41, `a tap picks a blade (${s.blade + 1}, ${s.tapR && s.tapR.toFixed(2)} m out)`);
  const at = await pg.innerText('.f3d-at'), here = Math.PI * 2 * s.tapR * N1 / 60; ok(at.includes(`tip ${(Math.PI * D * N1 / 60).toFixed(1)}`) && near(parseFloat(/middle: ([\d.]+)/.exec(at)[1]), here, .06), 'it says the tip speed and the speed where you tapped: ' + at);
  for (const a of [-.35, .35]) { await pg.waitForTimeout(400); await pg.mouse.click(X + q * a * .5, Y - q * .25); ok((await S(pg)).blade !== null, 'a tap anywhere on the ring of blades finds one'); } s = await S(pg);
  await pg.waitForTimeout(400); await pg.mouse.click(X, Y); ok((await S(pg)).blade === s.blade, 'a tap on the nose changes nothing');
  await pg.click('.f3d-next'); ok((await S(pg)).blade === (s.blade + 1) % 18, 'Next blade does the same without a tap');
  await pg.click('[data-t=in]'); await pg.click('[data-t=left]'); await pg.click('[data-t=up]'); const u = await S(pg); ok(u.v.zoom > 1 && u.v.az > s.v.az && u.v.pol > s.v.pol, 'buttons zoom, and turn the way a finger does');
  await pg.waitForTimeout(400); await pg.mouse.dblclick(X, Y - q * .3); ok(JSON.stringify((await S(pg)).v) === JSON.stringify(s.v), 'a double tap goes back to the first view');
  await pg.click('[data-t=in]'); await pg.locator('.f3d-view').dispatchEvent('dblclick'); ok(JSON.stringify((await S(pg)).v) === JSON.stringify(s.v), 'Safari on a phone sends one touch and a dblclick for a double tap: that goes back too');
  await pg.focus('.f3d-view'); for (const k of ['ArrowRight', 'ArrowRight', 'ArrowDown', '+']) await pg.keyboard.press(k); const w = await S(pg); ok(near(w.v.az, s.v.az - 10, 1e-6) && near(w.v.pol, s.v.pol - 5, 1e-6) && w.v.zoom === 1.25, 'arrow keys turn 5° each, + zooms');
  ok(await pg.evaluate(() => __lesson.idx()) === 7, 'and the arrow keys did not change the step'); await pg.keyboard.press('Home');
  if (phone) { const c = await pg.context().newCDPSession(pg), touch = (type, d) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: X - d, y: Y, id: 1 }, { x: X + d, y: Y, id: 2 }] });
    await touch('touchStart', 40); for (const d of [50, 60, 70, 80]) await touch('touchMove', d); await touch('touchEnd'); await pg.waitForTimeout(100); s = await S(pg); ok(near(s.v.zoom, 2, .1), 'two fingers twice as far apart: twice as near (' + s.v.zoom.toFixed(2) + ')'); }

  /* out of sight: nothing runs */
  await pg.click('.f3d-spin'); await pg.waitForTimeout(300); ok((await S(pg)).running, 'Spin: it turns again');
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(100); s = await S(pg); await pg.waitForTimeout(500);
  ok(!s.open && !s.running && (await S(pg)).frames === s.frames, 'closed: nothing is drawn'); ok(await pg.evaluate(() => document.activeElement.className) === 'f3d-open', 'Escape closes it, and focus is back on the button');
  ok(await pg.evaluate(() => !document.querySelector('#u-stage').inert && !document.querySelector('#u-sheet').inert), 'closed: stage and sheet are in reach again');
  await pg.click('.f3d-open'); await pg.waitForTimeout(300); await go(pg, 9); ok(!(await S(pg)).open, 'the next step closes it'); await go(pg, 8); await pg.click('.f3d-open'); await pg.waitForTimeout(300);
  await pg.evaluate(() => document.querySelector('.f3d canvas').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()); await pg.waitForSelector('.f3d-lost:not([hidden])', { timeout: 5000 }).catch(() => {});
  const lost = await pg.locator('.f3d-lost:visible').count(); ok(lost === 1, 'the graphics chip gives up: the panel says so'); if (lost) { const n = (await S(pg)).frames; await pg.click('.f3d-lost button'); await drawn(pg, n + 2).then(() => ok(true, 'Reload view draws it again'), () => ok(false, 'Reload view draws it again')); }
  await pg.context().close();
};
/* ---------- without what it needs, and with less motion ---------- */
const noGL = async () => { const pg = await open({ init: () => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return /webgl/.test(k) ? null : g.call(this, k, ...a); }; } }); await pg.waitForTimeout(2500);
  ok(!await pg.locator('.f3d-open:visible').count() && await pg.locator('#u-ws .pic svg').count() === 1 && !pg.asked.length, 'no WebGL: the drawing as before, no button, three.js not asked for'); await pg.context().close(); };
const noNet = async () => { const pg = await open({ cdn: false }); for (let i = 0; i < 400 && !pg.asked.length; i++) await pg.waitForTimeout(100); await pg.waitForTimeout(800); ok(pg.asked.length > 0 && !await pg.locator('.f3d-open:visible').count() && await pg.locator('#u-ws .pic svg').count() === 1, 'three.js does not come: the drawing as before, no button'); await pg.context().close(); };
const calm = async () => { const pg = await open({ reducedMotion: 'reduce' }); await three(pg); await pg.click('.f3d-open'); await drawn(pg); await pg.waitForTimeout(400); const s = await S(pg); ok(!s.running && s.angle === 0, 'reduced motion: the fan stands still until Spin is pressed'); await pg.context().close(); };
/* the answer to a tap is on a small phone's screen, under the fan, without scrolling; the fan keeps its size and place; what the hint said stays readable below */
const small = async () => { for (const [w, h] of phone ? [[360, 640], [390, 664], [664, 320]] : []) { const pg = await open({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true }), at = `${w}x${h}: `; await three(pg); await pg.click('.f3d-open'); await drawn(pg, 2);
  const box = s => pg.evaluate(s => { const e = document.querySelector(s), r = e.getBoundingClientRect(); return { top: r.top, end: r.bottom, h: r.height, text: e.textContent, over: innerHeight - r.bottom, hit: r.height ? e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)) : false }; }, s);
  const v = await box('.f3d-view'), hint = await box('.f3d-hint'); ok(/Tap a blade/.test(hint.text) && hint.hit && hint.over >= 0, at + 'before a tap the hint says that a blade can be tapped'); const r = await pg.locator('.f3d-view').boundingBox(); await pg.touchscreen.tap(r.x + r.width / 2, r.y + r.height * .2); await pg.waitForTimeout(300);
  const a = await box('.f3d-at'), z = await box('.f3d-view'), m = await box('.f3d-more'); ok(/^Blade \d+ of 18: tip/.test(a.text) && a.hit && a.over >= 0 && a.top - z.end < 24, at + `the answer to a tap stands under the fan, on the screen (${Math.round(a.top)} to ${Math.round(a.end)} of ${h}: "${a.text}")`);
  ok(z.top === v.top && z.h === v.h, at + 'the fan does not jump when it answers'); ok(/Drag to turn, pinch to zoom, double tap to reset/.test(m.text) && /60 times slower/.test(m.text), at + 'how to turn it stays readable below'); await pg.context().close(); } };
/* step 14: why the blades twist */
const ref = JSON.parse(fs.readFileSync(ROOT + 'kit/reference/reference-engine.json')).values, R = k => ref['esn011.' + k].value;
const twist = async () => { const pg = await open({ step: 14 }); await three(pg); await pg.click('.f3d-open'); await drawn(pg); let s = await S(pg);
  ok(s.twist && s.at === 0 && await pg.innerText('.f3d h2') === 'Why the blades twist' && !await pg.locator('.f3d-next, .f3d-spin, #f3d-r').locator('visible=true').count(), 'step 14 opens on one blade, cut at the hub, without the speed controls');
  /* the air's speed along the axis: W2 through the fan's ring, the standard day's air slowed to it (cp 1005, γ 1.4, R 287.05: read to 0.5 m/s) */
  const rt = R('design.fanD') / 2, rh = rt * R('design.fanHubTip'), N1 = R('takeoff.N1'), A = Math.PI * (rt * rt - rh * rh); let Cx = 150; for (let i = 0; i < 80; i++) Cx = R('takeoff.W2') / (101325 / 287.05 / 288.15 * (1 - Cx * Cx / 2010 / 288.15) ** 2.5 * A);
  for (const t of [0, 50, 100]) { await pg.locator('#f3d-t').fill(String(t)); const r = rh + t / 100 * (rt - rh), U = 2 * Math.PI * r * N1 / 60, b = Math.atan2(U, Cx) * 180 / Math.PI, says = parseFloat(await pg.innerText('.f3d-b')), key = (await pg.innerText('.f3d-key')).match(/[\d.]+(?= m\/s)/g).map(Number);
    ok(near(says, b, .11) && near(key[0], Cx, .5) && near(key[1], U, .06) && near(key[2], Math.hypot(U, Cx), .5), `${r.toFixed(2)} m out: the air at ${says}°, worked ${b.toFixed(1)}; speeds ${key.join(', ')}`);
    /* the arrows as they stand in the scene, x along the axis from the nose back, z out along the blade. The fan's angle grows about +x (turnRate), so a blade out along +z moves to -y */
    await pg.waitForTimeout(150); const { arrows, turns } = await pg.evaluate(() => ({ arrows: window.F1Fan3D.state().arrows, turns: window.F1Fan3D.turnRate(1000) > 0 })), d = arrows.map(([a, z]) => z.map((v, i) => v - a[i])), k = d[0][0] / Cx, is = (v, w) => v.every((x, i) => near(x, w[i] * k, .004)), meets = (a, z) => a.every((x, i) => near(x, z[i], .004));
    ok(k > 0 && is(d[0], [Cx, 0, 0]), `${r.toFixed(2)} m out: Cx points along the axis, from the nose back (${d[0].map(x => x.toFixed(2))})`); ok(turns && is(d[1], [0, -U, 0]), `${r.toFixed(2)} m out: U points the way the blade moves (${d[1].map(x => x.toFixed(2))})`);
    ok(is(d[2], [Cx, U, 0]) && meets(arrows[2][1], arrows[1][0]) && meets(arrows[1][1], arrows[0][1]) && meets(arrows[2][0], arrows[0][0]), `${r.toFixed(2)} m out: W₁ is the air less the blade: W₁, then U, ends where Cx ends`); }
  await pg.waitForTimeout(400); const L = await pg.evaluate(() => { const v = document.querySelector('.f3d-view').getBoundingClientRect(); return [...document.querySelectorAll('.f3d-l')].map(e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, in: r.left >= v.left && r.right <= v.right && r.top >= v.top && r.bottom <= v.bottom }; }); });
  ok(L.length === 3 && L.every(l => l.in) && L[2].x < L[1].x && L[0].y > L[1].y && L[0].y > L[2].y, 'the three arrows are named in view: W₁ left, U right, Cx at the foot, as in the lesson');
  await pg.waitForFunction(() => !window.F1Fan3D.state().running, null, { timeout: 15000 }).catch(() => {}); s = await S(pg); await pg.waitForTimeout(500); ok(!s.running && (await S(pg)).frames === s.frames, 'the one blade stands still: nothing is drawn');
  await pg.click('.f3d-hub'); ok((await S(pg)).at === 0, 'Hub goes to the hub'); await pg.click('.f3d-tip'); ok((await S(pg)).at === 1, 'Tip goes to the tip'); await pg.click('[data-t=in]'); await pg.click('[data-t=reset]'); ok(JSON.stringify((await S(pg)).v) === JSON.stringify(s.v), 'reset goes back to this view, not the fan\'s');
  const p = await pg.evaluate(() => { const r = document.querySelector('.f3d-view').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }); let hit = 1; for (let i = 2; i < 9 && hit === 1; i++) for (let j = 2; j < 9 && hit === 1; j++) { await pg.mouse.click(p.x + p.w * i / 10, p.y + p.h * j / 10); await pg.waitForTimeout(340); hit = (await S(pg)).at; }
  ok(hit < 1 && hit >= 0, `a tap on the blade cuts it there (${hit})`);
  await go(pg, 8); ok(!(await S(pg)).open, 'from step 14 to step 8: the blade\'s panel closes'); await pg.click('.f3d-open'); s = await S(pg); ok(!s.twist && await pg.locator('.f3d-next').isVisible() && await pg.locator('.f3d-low.tw-off .f3d-sum').innerText() === `πD × N ÷ 60 = ${(Math.PI * 2 * rt).toFixed(2)} m × 1,300 ÷ 60`, 'back at step 8: the whole fan again, with its sum'); await pg.context().close(); };
/* the fan stays in view while its controls are used: small phones, a phone on its side, and 200 % zoom (half the width and height) */
const stays = async () => { for (const [w, h] of phone ? [[360, 640], [195, 422], [664, 320]] : [[640, 400], [900, 500], [900, 700]]) for (const n of [8, 14]) { const pg = await open({ step: n, viewport: { width: w, height: h } }), tag = `${w}x${h} step ${n}: `; await three(pg); await pg.click('.f3d-open'); await drawn(pg);
  for (const c of n === 8 ? ['#f3d-r', '.f3d-next'] : ['#f3d-t', '.f3d-tip']) { await pg.focus(c); await pg.waitForTimeout(150); const r = await pg.evaluate(c => { const e = document.querySelector(c), k = e.getBoundingClientRect(), v = document.querySelector('.f3d-view').getBoundingClientRect(), hit = (x, y, q) => { const t = document.elementFromPoint(x, y); return !!t && !!t.closest(q); };
      return { view: Math.round(v.height), seen: v.top >= 51 && v.bottom <= innerHeight + 1 && hit(v.left + v.width / 2, v.top + 6, '.f3d-view') && hit(v.left + v.width / 2, v.bottom - 6, '.f3d-view'), control: k.top >= 0 && k.bottom <= innerHeight + 1 && hit(k.left + k.width / 2, k.top + k.height / 2, c) }; }, c);
    ok(r.seen && r.control && r.view >= 110, tag + `the whole fan and ${c} are on the screen together (${JSON.stringify(r)})`); }
  await pg.context().close(); } };
const step = (n, f) => f().catch(e => ok(false, n + ' stopped: ' + e.message.split('\n')[0]));
await Promise.all([step('the way through', main), step('no WebGL', noGL), step('no three.js', noNet), step('reduced motion', calm), step('a small phone', small)]);
await step('the twist', twist); await step('the fan stays', stays);   // after the others: each scene takes seconds to build in software, and nine at once starve each other
await b.close();
ok(!errs.length, 'no page errors: ' + errs.join('; '));
console.log(fails ? `fan3d: ${fails} failed` : 'fan3d: all passed'); process.exitCode = fails ? 1 : 0;
