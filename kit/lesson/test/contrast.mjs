/* Small words on a unit page's sheet, side panel and course bar are dark enough to read: 4.5 to 1 against what is behind them
   (WCAG 2 AA; 3 to 1 from 24 px, or 18.66 px bold), in the light and the dark theme.
     node kit/lesson/test/contrast.mjs [unit ...]
   It reads every line of text in the built page, shown or folded away, as Chrome computes its colour: the home, Review after a miss, every
   step of Watch, its questions and its end, Practise as a worked example, guided and on your own, the calculator, a miss and
   the full solution, Do after a prediction, the unit mastered, the symbols and the transcript. The pictures' own labels are not read (they stand on shapes: the picture tests).
   Not held to it, as in WCAG: a control that is switched off. Nor the Watch header's tag and key hint, which a unit page never shows.
   QA_VIEWPORT 390 | 1280 checks that width alone (the lessons gate runs once for each); without it, both.
   Last line: "contrast: N passed, M failed". */
import { chromium } from '../../../tools/qa/node_modules/playwright/index.mjs'; import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../../../', import.meta.url)), want = process.argv.slice(2).filter(a => !a.startsWith('--'));
const units = (await import('./units.mjs')).pick(want);
if (!units.length) { console.log(`FAIL no built unit named ${want.join(', ')}`); process.exit(1); }
let fails = 0, passes = 0; const ok = (c, m) => { if (c) passes++; else { fails++; console.log('FAIL ' + m); } };
const b = await chromium.launch();

const SCAN = () => {
  const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), memo = {};
  const rgba = s => memo[s] || (memo[s] = (() => { c.clearRect(0, 0, 1, 1); c.fillStyle = s; c.fillRect(0, 0, 1, 1); const d = c.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; })());
  const over = (t, u) => [0, 1, 2].map(i => t[i] * t[3] + u[i] * (1 - t[3])).concat(1);
  const lum = q => { const [r, g, l] = q.map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * l; };
  const behind = e => { const up = []; for (let x = e; x; x = x.parentElement) { const q = rgba(getComputedStyle(x).backgroundColor); if (q[3] > 0) up.push(q); if (q[3] === 1) break; } return up.reverse().reduce((a, q) => over(q, a), [255, 255, 255, 1]); };
  const name = e => { const one = x => x.tagName.toLowerCase() + [...x.classList].slice(0, 2).map(k => '.' + k).join(''); return [e.parentElement, e].map(one).join(' > '); };
  const out = {}; let n = 0;
  for (const root of document.querySelectorAll('.u-sheet, .u-panel, .cbar')) { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let t;
    while ((t = w.nextNode())) { const e = t.parentElement, s = t.textContent.trim(); if (!s || e.closest('script, style, svg, :disabled, [aria-disabled="true"], .vh, .sr, .u-lesson > header :is(.tag, .hkeys)')) continue;
      const g = getComputedStyle(e), px = parseFloat(g.fontSize), need = px >= 24 || (px >= 18.66 && +g.fontWeight >= 700) ? 3 : 4.5, bg = behind(e); let q = [...rgba(g.color)];
      for (let x = e; x && x !== root; x = x.parentElement) { if (x.getAnimations().length) continue; q[3] *= +getComputedStyle(x).opacity; }   /* a fade that is still running ends whole */
      const a = lum(over(q, bg)), z = lum(bg), r = (Math.max(a, z) + .05) / (Math.min(a, z) + .05); n++;
      if (r < need) { const k = name(e); if (!out[k] || r < out[k].r) out[k] = { r: +r.toFixed(2), need, px: +px.toFixed(1), s: s.slice(0, 40) }; } } }
  return { n, low: out }; };

async function run(u, w, h, theme) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce', colorScheme: theme, hasTouch: w < 600 }), pg = await ctx.newPage(), url = 'file://' + ROOT + u.out, low = {}, did = new Set(); let read = 0;
  await ctx.route(/^(https?|wss?):/, r => r.abort());
  const scan = async at => { await pg.waitForTimeout(60); const s = await pg.evaluate(SCAN); read += s.n; did.add(at); for (const [k, v] of Object.entries(s.low)) if (!low[k] || v.r < low[k].r) low[k] = { ...v, at }; };
  const open = async (hash, seed) => { await pg.goto('about:blank'); await pg.goto(url); await pg.evaluate(([s, t]) => { localStorage.clear(); localStorage.setItem('jet-theme', t); if (s) localStorage.setItem('jet-course-skills', JSON.stringify(s)); }, [seed, theme]); await pg.goto('about:blank'); await pg.goto(url + hash); await pg.waitForTimeout(250); };
  const J = await (async () => { await open(''); return pg.evaluate(() => ({ ...window.JET_UNIT, kinds: Object.fromEntries(window.JET_UNIT.skills.map(i => [i, window.JetSkills[i].kind])), dark: matchMedia('(prefers-color-scheme:dark)').matches })); })();
  const seed = (id, stage, done = {}) => ({ v: 1, skills: Object.fromEntries(J.skills.map(i => [i, i === id ? { stage, streak: 0, right: stage, tries: stage, guided: stage ? 1 : 0, mastered: false, seen: [] } : { stage: 2, streak: 3, right: 3, tries: 3, mastered: true, box: 3, due: Date.now() + 9e9, seen: [] }])), done });
  const begin = async () => { const s = pg.locator('.u-part:not([hidden]) .mount > button'); if (await s.count() && await s.first().isVisible()) { await s.first().click(); await pg.waitForTimeout(120); } };
  let wrong = 987654321; const miss = async () => { const f = pg.locator('.u-part:not([hidden]) .item form.num-row:not([hidden])').filter({ has: pg.locator('input:not(:disabled)') }).last(); if (!await f.count()) return false; await f.locator('input').first().fill(String(wrong += 1e8)); await f.locator('input').first().press('Enter'); await pg.waitForTimeout(80); return true; };
  await scan('home');
  await pg.evaluate(() => { const a = document.querySelector('a[href="#key"]') || document.querySelector('#u-more'); a && a.click(); }); await scan('the symbols panel or the menu');
  if (J.pre.length) { await open('#review'); await scan('Review'); await begin(); await scan('Review, a question'); await miss(); await scan('Review, a miss'); }
  for (const id of J.skills) for (const stage of [0, 1, 2]) { await open('#practise', seed(id, stage)); await begin(); await scan(`Practise ${id}`);
    await pg.evaluate(() => document.querySelectorAll('.u-part:not([hidden]) .item .tool').forEach(e => e.offsetParent && e.click())); if (await miss()) await scan(`Practise ${id}, a miss`); for (let k = 0; k < 8 && await miss(); k++); await scan(`Practise ${id}, the solution`); }
  await open('#do'); await scan('Do'); await begin(); {
    /* a prediction the task takes: the model's middle value in the last box (m2's first box asks for a choice), or one of the choices (m4). Only a locked one counts: a refused value leaves the state after it unread */
    const box = pg.locator('#do form.predict input'), pick = pg.locator('#do .predict .choices button'), locked = async () => await box.count() ? await box.last().isDisabled() : await pick.count() > 0 && await pick.evaluateAll(B => B.every(b => b.disabled || b.getAttribute('aria-disabled') === 'true'));
    const n = await box.count(), at = await pg.evaluate(() => { const g = document.querySelector('#do input[type=range]'), m = Math.ceil(document.querySelectorAll('#do .stg button').length / 2) || 1; return g ? { mid: Math.round((+g.min + +g.max) / 2), max: +g.max, m } : null; });
    if (n && at) for (const v of [at.mid, Math.round(at.max * .95), Math.round(at.max * .8)]) { if (await locked()) break; for (let k = 0; k < n - 1; k++) await box.nth(k).fill(String(at.m)); await box.last().fill(String(v)); await box.last().press('Enter'); await pg.waitForTimeout(150); }
    else if (await pick.count()) { await pick.first().click(); await pg.waitForTimeout(150); }
    ok(await locked(), `${u.unit} ${w}x${h} ${theme}: a prediction is saved in the Do (typed or chosen), so the state after it is read`); } await scan('Do, after a prediction');
  await open('', seed(null, 0, Object.fromEntries(['check', 'watch', 'design', 'do'].map(k => [`${J.id}.${k}`, true])))); await scan('home, every skill mastered');
  await open('#watch'); const n = await pg.evaluate(() => LESSON.steps.length); for (let i = 0; i < n; i++) { await pg.evaluate(k => __lesson.go(k), i); await scan(`Watch step ${i + 1}`); }
  await pg.click('#next', { timeout: 2000 }).catch(() => {}); await scan('Watch, after the last step');
  await pg.evaluate(() => document.querySelector('#tx').click()); await scan('the transcript'); ok(await pg.locator('.u-panel .more').count() > 0 || !(await pg.evaluate(() => LESSON.steps.some(x => x.more))), `${u.unit} ${w}x${h} ${theme}: the transcript was read`);
  const t = `${u.unit} ${w}x${h} ${theme}:`; ok(J.dark === (theme === 'dark') && did.size >= 8 + n && read > 1000, `${t} the page was read in its states (${did.size} states, ${read} lines of text)`);
  const bad = Object.entries(low).sort((a, c) => a[1].r - c[1].r).map(([k, v]) => `${k} "${v.s}" ${v.r}, needs ${v.need} (${v.px} px; ${v.at})`);
  ok(!bad.length, `${t} every small text has its contrast:\n     ${bad.join('\n     ')}`); await ctx.close();
}
const VP = process.env.QA_VIEWPORT, AT = [[390, 844], [1280, 800]].filter(z => !VP || z[0] === +VP); ok(AT.length > 0, `QA_VIEWPORT is 390 or 1280 (${VP}): nothing was tested`);
const jobs = units.flatMap(u => AT.flatMap(z => ['light', 'dark'].map(t => [u, ...z, t])));
await Promise.all(Array.from({ length: 6 }, async () => { while (jobs.length) { const j = jobs.shift(); try { await run(...j); } catch (e) { ok(false, `${j[0].unit} ${j[1]} ${j[3]}: ${String(e.message).split('\n')[0]}`); } } }));
await b.close(); console.log(`contrast: ${passes} passed, ${fails} failed`); process.exit(fails ? 1 : 0);
