// the shared player's formula keys on f3's questions, on the BUILT page (tools/build-units.mjs, built in memory) at 390 and 1280: the Watch's formula questions
// and every f3.derive formula can be entered with the symbol keys and digits only, and are judged right; the keys show every
// letter of the problem and every sign it needs (a cube is ^ and a typed 3), stand at least 44 px high, have a spoken name and are reached by Tab.
//   node modules/00-foundations/lessons/f3/test/keys.mjs
import { chromium, serve, UNIT } from './serve.mjs';
import { buildUnit } from '../../../../../tools/build-units.mjs';
let n = 0, fails = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('FAIL ' + m); } };
const PAGE = 'modules/00-foundations/units/f3.html', built = buildUnit(UNIT.replace(/\/$/, '')), html = built.html || built;
const srv = await serve(), BASE = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch(), KEY = { '-': '−', '*': '×', '/': '÷', pi: 'π' };
const parts = expr => expr.replace(/\s+/g, '').match(/\^2|pi|[A-Za-z]|\d|./g).map(k => k === '^2' ? '²' : KEY[k] || k);
/* press the keys (Enter on every third, a click on the rest); a digit is typed */
const enter = async (page, root, expr) => { let i = 0; for (const k of parts(expr)) { if (/\d/.test(k)) { await page.keyboard.type(k); continue; } const key = page.locator(`${root} .symkeys button`).filter({ hasText: new RegExp(`^${k.replace(/[+^()]/g, '\\$&')}$`) }); if (await key.count() !== 1) return `no key ${k}`; if (i++ % 3 === 2) { await key.focus(); await page.keyboard.press('Enter'); } else await key.click(); } return ''; };
const look = (page, root) => page.evaluate(root => [...document.querySelectorAll(root + ' .symkeys button')].map(k => { const r = k.getBoundingClientRect(); return { k: k.textContent, name: k.getAttribute('aria-label'), h: r.height, w: r.width, in: r.left >= 0 && r.right <= innerWidth, tab: k.tabIndex }; }), root);
const judge = (keys, vars, where) => { ok(keys.every(k => k.h >= 44 && k.w >= 44 && k.in), `${where}: every key is 44 px or more and on the screen ${JSON.stringify(keys.filter(k => k.h < 44 || k.w < 44 || !k.in))}`); ok(keys.every(k => k.name && (/^[A-Za-z]$/.test(k.k) || k.name !== k.k) && k.tab === 0), `${where}: every key has a spoken name (a letter is its own) and is in the Tab order`);
  ok(vars.every(v => keys.some(k => k.k === v)) && [...'π+−×÷()^²'].every(s => keys.some(k => k.k === s)) && keys.filter(k => /^[A-Za-z]/.test(k.k)).length === vars.length, `${where}: the letter keys are the problem's letters (${vars}), all of them and no others, and the signs are there: ${keys.map(k => k.k).join(' ')}`); };
for (const [width, height] of [[390, 844], [1280, 800]]) {
  const ctx = await b.newContext({ viewport: { width, height } }); await ctx.route(u => !u.href.startsWith(BASE), r => r.abort()); await ctx.route(u => u.href.startsWith(BASE + PAGE), r => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html }));
  const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(BASE + PAGE + '?mute=1#watch'); await page.waitForFunction(() => window.__lesson); await page.waitForTimeout(700);
  const asks = await page.evaluate(() => LESSON.steps.map((s, i) => s.ask && s.ask.expr ? { i, expr: s.ask.expr, vars: Object.keys(s.ask.vars) } : 0).filter(Boolean)); ok(asks.length === 1, 'the Watch asks for one formula');
  for (const a of asks) { const w = `Watch step ${a.i + 1} at ${width}`, R = '.u-lesson .ask'; await page.evaluate(i => __lesson.go(i), a.i); await page.waitForTimeout(500); judge(await look(page, R), a.vars, w);
    const all = await page.locator(R + ' .symkeys button').count(); await page.focus(R + ' input'); let got = 0; for (let i = 0; i < all + 4 && got < all; i++) { await page.keyboard.press('Tab'); if (await page.evaluate(() => !!document.activeElement.closest('.symkeys'))) got++; } ok(got === all, `${w}: Tab reaches every key (${got} of ${all})`);
    await page.focus(R + ' input'); const miss = await enter(page, R, a.expr); ok(!miss, `${w}: ${miss}`); await page.press(R + ' input', 'Enter'); await page.waitForTimeout(300); ok(await page.locator(R + ' .go:not([hidden])').count() === 1, `${w}: ${a.expr}, entered with the keys, is right`); }
  /* every f3.derive formula, served one after another to a learner on their own */
  await page.goto(BASE + PAGE + '?mute=1#practise'); await page.reload(); await page.waitForTimeout(700);
  const forms = await page.evaluate(() => { const S = JetSkills['f3.derive'], m = new Map(); for (let i = 0; i < 600; i++) { const p = S.gen(Math.random, { solo: true }); if (!m.has(p.variant)) m.set(p.variant, p); } window.__F = [...m.values()]; return __F.map(p => ({ expr: p.expr, vars: Object.keys(p.vars), ctx: p.ctx })); }); ok(forms.length === 15, `15 formulas (${forms.length})`);
  for (const [i, f] of forms.entries()) { const w = `f3.derive "${f.expr}" at ${width}`, R = '#keytest';
    await page.evaluate(i => { const S = JetSkills['f3.derive']; S.gen = () => __F[i]; const s = JetPractice.skill('f3.derive'); const st = JetPractice.state(); st.skills['f3.derive'] = Object.assign(s, { stage: 2, streak: 0, mastered: false }); let el = document.querySelector('#practise .mount'); el.id = 'keytest'; JetPractice.ladder(el, ['f3.derive'], {}); }, i); await page.waitForTimeout(150);
    ok(await page.evaluate(([R, c]) => { const d = document.createElement('div'), t = e => e.textContent.replace(/\s+/g, ' ').trim(); d.innerHTML = c; return [...document.querySelectorAll(R + ' .item > .ctx')].some(e => e.offsetParent && t(e).includes(t(d))); }, [R, f.ctx]), `${w}: the problem is on the page`); judge(await look(page, R), f.vars, w);
    await page.focus(R + ' form.final input'); const miss = await enter(page, R, f.expr); ok(!miss, `${w}: ${miss}`); await page.press(R + ' form.final input', 'Enter'); await page.waitForTimeout(100); ok(/^Right/.test(await page.innerText(R + ' .fb')), `${w}: entered with the keys, is right: ${await page.innerText(R + ' .fb')}`); }
  ok(!errors.length, `page errors at ${width}: ${errors.join('; ')}`); await ctx.close(); }
await b.close(); srv.close(); console.log(fails ? `f3 keys: ${fails} failed of ${n}` : `f3 keys: all ${n} passed`); process.exit(fails ? 1 : 0);
