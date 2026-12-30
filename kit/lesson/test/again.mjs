/* "Explain again" before and after the answer, on every step that asks, of each built unit page, as a visitor meets it.
     node kit/lesson/test/again.mjs [unit ...]        QA_VIEWPORT 390 | 1280 (without it 1280)
     node kit/lesson/test/again.mjs --texts [unit ...]    the first part alone, no browser
   1. the first hint, all that the link shows before the answer, gives no answer away: not its number, not its formula, not the words of the right choice
   2. while the question is open, also after a wrong answer, the link gives the first hint (on a step that asks first, in the question's own hints), never the
      longer explanation (more: in lesson.js), and nothing in the caption is the answer. Once it is answered, the whole explanation, and still on coming back
   Then faults are planted, and the test fails if it misses one. Last line: "explain again: N passed, M failed". */
import { readFileSync } from 'node:fs'; import vm from 'node:vm'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url'; import { pick } from './units.mjs'; import { unitScripts } from '../paths.mjs';
const ROOT = fileURLToPath(new URL('../../../', import.meta.url)), W = +(process.env.QA_VIEWPORT || 1280), args = process.argv.slice(2), units = pick(args.filter(a => a !== '--texts')), require = createRequire(import.meta.url);
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const text = h => String(h ?? '').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(), bare = s => text(s).toLowerCase().replace(/[−–]/g, '-').replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/[\s.]+/g, '');
/* does the text t hold the answer of the question a? A number within half a percent, the formula as it is typed, or the right choice word for word */
const tells = (t, a) => a.choices ? !a.guess && text(a.choices[a.ans]).length > 8 && bare(t).includes(bare(a.choices[a.ans])) : a.expr ? bare(t).includes(bare(a.expr))
  : (text(t).match(/\d[\d,]*(?:\.\d+)?/g) || []).some(x => { const v = +x.replace(/,/g, ''); return Math.abs(v - Math.abs(a.num)) <= Math.abs(a.num) * .005; });

/* 1 */
const lesson = u => { const ctx = { JetRef: require(ROOT + 'kit/reference/reference.js'), console, document: { readyState: 'loading', addEventListener() {} }, queueMicrotask() {} }; ctx.window = ctx; vm.createContext(ctx); for (const f of unitScripts(u.src.replace(/\/?$/, '/'))) vm.runInContext(readFileSync(ROOT + f, 'utf8'), ctx, { filename: f }); return ctx.LESSON; };
const texts = (u, L) => L.steps.flatMap((s, i) => s.ask && s.ask.hints && s.ask.hints.length ? [[`${u.unit} step ${i + 1}: the first hint gives the answer away ("${text(s.ask.hints[0]).slice(0, 80)}")`, tells(s.ask.hints[0], s.ask)]] : []);
for (const u of units) { const L = lesson(u), T = texts(u, L); ok(T.length > 0, `${u.unit}: no hint was read`); for (const [m, bad] of T) ok(!bad, m); }
for (const [what, t, a] of [['a number', 'A thousand of them need 1,775.2 ÷ 100 = 17.75', { num: 17.75 }], ['a formula', 'So the oxygen is 32 × (c + h/4)', { expr: 'c + h/4' }], ['a choice', 'You see that <em>it stays the same</em>.', { choices: ['It doubles', 'It stays the same'], ans: 1 }]]) ok(tells(t, a), `planted: ${what} in a hint is not seen`);

/* 2 */
if (!args.includes('--texts')) {
  const { chromium } = await import('../../../tools/qa/node_modules/playwright/index.mjs'), b = await chromium.launch({ args: ['--mute-audio'] }), UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';
  const visit = async html => { const c = await b.newContext({ viewport: { width: W, height: W < 600 ? 844 : 800 }, hasTouch: W < 600, isMobile: W < 600, userAgent: UA }), p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
    await p.addInitScript(() => { Object.defineProperty(navigator, 'webdriver', { get: () => false }); speechSynthesis.speak = () => {}; HTMLMediaElement.prototype.play = () => Promise.resolve(); HTMLMediaElement.prototype.pause = () => {}; });
    await c.route(/^http/, r => r.request().url().startsWith('http://unit.test/') ? r.fulfill({ contentType: 'text/html', body: html }) : r.abort()); await p.goto('http://unit.test/u.html#watch');
    await p.waitForFunction(() => window.__lesson && window.LESSON && !document.querySelector('#play').disabled && !document.querySelector('#u-meter'), null, { timeout: 20000 }); await p.waitForTimeout(300); return p; };
  const go = (p, i) => p.evaluate(i => { __lesson.pause(); __lesson.go(i); }, i).then(() => p.waitForTimeout(200));
  /* press the link, and read what it shows: the caption, and the question's own hints */
  const press = p => p.evaluate(() => { const a = document.querySelector('#again'); if (!a.disabled) a.click(); }).then(() => p.waitForTimeout(200)).then(() => p.evaluate(() => ({ cap: document.querySelector('#cap').textContent, hints: (document.querySelector('.u-lesson .ask:not(#u-mirror) .hints') || {}).textContent || '', done: !(document.querySelector('.u-lesson .ask:not(#u-mirror) .go') || {}).hidden })));
  const answer = (p, right) => p.evaluate(right => { const a = LESSON.steps[__lesson.idx()].ask, A = document.querySelector('.u-lesson .ask:not(#u-mirror)'); if (a.choices) return A.querySelector(`.choices button[data-j="${right ? a.ans : a.choices.findIndex((_, j) => j !== a.ans)}"]`).click();
    const i = A.querySelector('#numIn'); i.value = a.expr ? (right ? a.expr : '1') : String(right ? a.num : a.num * 7.3); A.querySelector('form').requestSubmit(); }, right).then(() => p.waitForTimeout(250));
  const run = async (u, html, ok) => { const p = await visit(html), S = await p.evaluate(() => LESSON.steps.map(s => s.ask ? { find: !!s.find, more: s.more || '', say: s.say, a: { num: s.ask.num, expr: s.ask.expr, choices: s.ask.choices, ans: s.ask.ans, guess: s.ask.guess, hints: s.ask.hints } } : null)); let n = 0, whole = 0;
    for (const [i, s] of S.entries()) { if (!s) continue; n++; const N = `${u.unit} step ${i + 1}`, more = bare(s.more), hint = bare((s.a.hints || [])[0]);
      const shut = (r, when) => { ok(!r.done, `${N}, ${when}: the question is still open`); ok(!more || !bare(r.cap).includes(more), `${N}, ${when}: the link shows the longer explanation ("${text(s.more).slice(0, 60)}")`); ok(!tells(r.cap, s.a), `${N}, ${when}: the caption tells the answer ("${text(r.cap).slice(-80)}")`);
        if (hint) ok(bare(s.find ? r.hints : r.cap).includes(hint), `${N}, ${when}: the link gives the first hint ("${text(s.find ? r.hints : r.cap).slice(0, 60)}")`); };
      await go(p, i); shut(await press(p), 'before the answer');
      if (!s.a.guess) { await answer(p, false); shut(await press(p), 'after a wrong answer'); }
      await answer(p, true); await p.waitForTimeout(150); let r = await press(p); ok(r.done, `${N}: the right answer is taken`);
      if (more) { whole++; ok(bare(r.cap).includes(more), `${N}, answered: the link shows the whole explanation ("${text(r.cap).slice(0, 60)}")`); await go(p, i ? i - 1 : i + 1); await go(p, i); r = await press(p); ok(bare(r.cap).includes(more), `${N}, answered, on coming back: the whole explanation ("${text(r.cap).slice(0, 60)}")`); } }
    ok(n > 0 && whole > 0, `${u.unit}: ${n} questions, ${whole} with a longer explanation`); ok(!p.errs.length, `${u.unit}: page error ${p.errs[0]}`); await p.context().close(); };
  const place = a => new RegExp(a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[ \t]+/g, '[ \\t]*'), 'g');   // a page may be built without the spaces between tokens
  const PLANTS = [['the explanation opens before the answer', 'b.more && b.ask && !answered()', 'false', /before the answer: the link shows the longer explanation/], ['the explanation stays shut after the answer', 'b.more && b.ask && !answered()', 'b.more && b.ask', /answered: the link shows the whole explanation/]];
  let planted = false;
  for (const u of units) { const html = readFileSync(ROOT + u.out, 'utf8'); await run(u, html, ok); if (planted) continue; planted = true;
    await Promise.all(PLANTS.map(async ([what, a, z, says]) => { if (!place(a).test(html)) return ok(false, `${u.unit} planted: "${what}" finds no place in the page`); const bad = []; await run(u, html.replace(place(a), () => z), (c, m) => { if (!c) bad.push(m); }).catch(e => bad.push(String(e).slice(0, 120))); ok(bad.some(m => says.test(m)), `${u.unit} planted: ${what} is not seen (${bad[0] || 'nothing said'})`); })); }
  await b.close(); }
console.log(`explain again: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
