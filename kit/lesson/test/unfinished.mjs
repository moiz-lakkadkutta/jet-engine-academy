/* The option `unfinished` (player.js, LP.unfinished): a formula that is equal to the answer but not simplified gets a free note.
     node kit/lesson/test/unfinished.mjs      QA_VIEWPORT=390|1280
   1. in the page, without a form: LP.countVar, and what the function is given
   2. Watch, and practice with its first line given, on your own, in a check, in Review and at exam depth, with planted questions (c3's and c4's):
      every unfinished form gets the note, every finished one is right; the note is free, however often, the box keeps its text and the
      focus, and the live region gets it again each time; then a right answer is still a clean first try.
      From the third note on one problem the worked solution is on offer: opened it counts, left alone it doesn't
   3. a note after a miss, a unit's own text, a function that fails, the skill's option and the item's, and no option at all
   Last line: "unfinished: N passed, M failed". */
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { chromium } from '../../../tools/qa/node_modules/playwright/index.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
(await import('./units.mjs')).pick(process.argv.slice(2));   // it takes no unit: a name that is not registered is still refused
const srv = await new Promise(res => { const s = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split(/[?#]/)[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1', () => res(s)); });
const BASE = `http://127.0.0.1:${srv.address().port}/`, NOTE = 'Equal to the answer, but not finished. Simplify it further.', w = +(process.env.QA_VIEWPORT || 1280), VP = { width: w, height: w < 600 ? 844 : 800 };
let pass = 0, fail = 0; const ok = (c, m, i = '') => { if (c) pass++; else { fail++; console.log(`FAIL ${m}${i ? ': ' + i : ''}`); } };

/* the planted questions. The page gets this text: the functions are the unit's, so they use only LP. got: what each was given */
const ASKS = `(() => { const LP = window.LP, got = window.__got = [], cj = n => t => { got.push(t); return LP.countVar(t, 'Vj') > n || /\\^\\s*\\(?\\s*[2-9]/.test(t); }, V = { V0: [200, 260], Vj: [300, 650] };
  const q = (expr, vars, unfinished) => ({ q: 'Simplify it.', ctx: 'Simplify it.', ask: 'x =', expr, vars, unfinished, traps: [['V0/Vj', 'Upside down.']], hints: ['Cancel.'], work: ['x = given', 'x = short'], show: 'So.', why: 'It cancels.' });
  return { eff: q('2*V0/(Vj+V0)', V, cj(1)), wake: q('(Vj-V0)/(2*V0)', V, cj(1)), share: q('(Vj-V0)/(Vj+V0)', V, cj(2)), tsfc: q('(V0+Fs/2)/(k*H)', { V0: [100, 600], Fs: [80, 700], k: [.35, .55], H: [40, 50] }, t => LP.countVar(t, 'V0') >= 3),
    none: q('2*V0/(Vj+V0)', V), text: q('2*V0/(Vj+V0)', V, () => 'Cancel <Vj − V₀> first.'), fails: q('2*V0/(Vj+V0)', V, () => { throw Error('no'); }), temp: q('T2/T3', { T2: [220, 310], T3: [500, 950] }, t => { got.push(t); return LP.countVar(t, 'T2') > 1; }) }; })()`;
const LONG = '(Vj-V0)*V0/(0.5*(Vj-V0)*(Vj+V0))', CASES = {
  eff: [[LONG, '(Vj−V₀)*V₀/(0.5*(Vj−V₀)*(Vj+V₀))', '( vj - v0 ) × v0 ÷ ( 0.5 × ( vj - v0 ) × ( vj + v0 ) )', 'x = ' + LONG, 'x = (Vj − V₀) × V₀ ÷ (0.5 × (Vj − V₀) × (Vj + V₀))'], ['2/(1+Vj/V0)', 'V0/(0.5*(Vj+V0))', '2*V0*(Vj+V0)^-1', 'x = 2V₀/(Vj + V₀)']],
  wake: [['0.5*(Vj-V0)^2/((Vj-V0)*V0)', '0.5 × (Vj − V₀)² ÷ ((Vj − V₀) × V₀)'], ['0.5*(Vj-V0)/V0']],
  share: [['(Vj-V0)^2/(Vj^2-V0^2)', '(Vj-V0)*(Vj-V0)/((Vj-V0)*(Vj+V0))'], ['(Vj-V0)/(Vj+V0)']],
  tsfc: [['V0/(k*(2*V0/(2*V0+Fs))*H)', 'V0/(k*H)*(2*V0+Fs)/(2*V0)', 'x = V₀ ÷ (k × H) × (2V₀ + Fs) ÷ (2V₀)'], ['(V0 + Fs/2)/(k*H)', '(2*V0+Fs)/(2*k*H)']] };

const browser = await chromium.launch();
async function open(url, lesson) { const ctx = await browser.newContext({ viewport: VP, reducedMotion: 'reduce' }), page = await ctx.newPage(), errs = []; page.on('pageerror', e => errs.push(e.message));
  await ctx.route(u => !u.href.startsWith(BASE), r => r.abort()); if (lesson) await ctx.route('**/k3-lesson.js', r => r.fulfill({ contentType: 'text/javascript', body: lesson }));
  await page.goto(BASE + 'kit/lesson/test/fixture/' + url); return { ctx, page, errs }; }

/* the same checks for every place a formula is asked. at: start(name, more) puts the question up; box, fb: selectors; done(page): the answer was accepted */
async function place(name, page, at) {
  const read = () => page.evaluate(([b, f]) => { const x = document.querySelector(b), m = document.querySelector(f), n = m.parentElement.querySelector('.notes'), s = [...document.querySelectorAll('.tool')].filter(e => e.offsetParent).map(e => e.dataset.t); return { t: m.hidden ? '' : m.textContent.trim(), html: m.innerHTML, bad: m.classList.contains('bad'), note: m.classList.contains('note'), live: !m.matches('[role=status],[aria-live]') && m.getClientRects().length > 0 && !!n && n.matches('[aria-live=polite]') && n.getClientRects().length > 0 && !n.closest('[aria-hidden=true],[inert]') && n.textContent.trim() === m.innerText.trim(), put: window.__put || 0,
    val: x && x.value, open: !!x && !x.disabled, focus: document.activeElement === x, inv: !!x && x.getAttribute('aria-invalid') === 'true', hint: s.includes('hint'), sol: s.includes('sol'), over: [...document.querySelectorAll('.go')].some(g => !g.hidden) }; }, [at.box, at.fb]);
  const type = async (v, click) => { await page.fill(at.box, v); if (click) await page.click(at.form + ' button[type=submit]'); else await page.press(at.box, 'Enter'); await page.waitForTimeout(40); return read(); };
  const free = (r, v, t = NOTE, sol = false) => r.t === t + (sol ? at.more : '') && !r.bad && r.note && !r.inv && r.live && r.open && r.val === v && r.focus && !r.over && r.sol === sol && r.hint;
  for (const [q, [UN, FIN]] of Object.entries(CASES)) {
    for (const [i, v] of UN.entries()) { await at.start(q); const r = await type(v, i % 2 === 0); ok(free(r, v), `${name}: ${v} gets the free note`, JSON.stringify({ ...r, html: '' })); }
    for (const v of FIN) { await at.start(q); const r = await type(v); ok(r.over && /^✓?\s*Right/.test(r.t), `${name}: ${v} is right`, r.t); } }
  /* three times, then right: still clean. The live region gets the note each time */
  await at.start('eff'); await page.evaluate(f => { window.__put = 0; new MutationObserver(l => { if (l.some(m => m.addedNodes.length)) window.__put++; }).observe(document.querySelector(f).parentElement.querySelector('.notes'), { childList: true, subtree: true }); }, at.fb);
  for (let i = 1; i <= 4; i++) { const r = await type(LONG, i === 2); ok(free(r, LONG, NOTE, i >= 3) && r.put === i, `${name}: the same again is free, and said again (${i})${i >= 3 ? ', with the worked solution on offer' : ', with no worked solution yet'}`, `${r.t} · put ${r.put} · solution ${r.sol}`); }
  let r = await type('2*V0/(Vj+V0)'); ok(r.over && /^✓?\s*Right/.test(r.t) && await at.clean(r, true), `${name}: after four notes, the offer left alone, the right answer is a clean first try`, r.t);
  await at.start('eff'); for (let i = 0; i < 3; i++) await type(LONG); await page.click(at.sol, { timeout: 2000 }).catch(() => {}); await page.waitForTimeout(40); r = await read(); ok(r.over && !/^✓?\s*Right/.test(r.t) && await at.opened(), `${name}: the worked solution opened from there ends the problem, not clean, as after two misses`, r.t);
  await at.start('eff'); await type(LONG); await type(LONG); r = await type('V0/Vj'); ok(r.bad && r.sol === !!at.first, `${name}: two notes and one miss are one miss: ${at.first ? 'the worked solution is on offer' : 'no worked solution yet'}`, `${r.t} · ${r.sol}`);
  /* after a miss: free too, and the miss still counts once */
  await at.start('eff'); r = await type('V0/Vj'); ok(r.bad && /Upside down/.test(r.t), `${name}: a wrong formula is a miss, as before`, r.t);
  r = await type(LONG); ok(free(r, LONG, NOTE, !!at.first), `${name}: after a miss the note is free`, r.t); r = await type('V0/Vj+1'); ok(r.bad && r.sol, `${name}: the second miss offers the worked solution`, `${r.t} · ${r.sol}`);
  r = await type(LONG); ok(r.t === NOTE && !r.over && r.sol && r.hint, `${name}: after it the note leaves hint and worked solution within reach`, r.t);
  r = await type('2*V0/(Vj+V0)'); ok(r.over && !(await at.clean(r)), `${name}: and that answer is not clean`, r.t);
  await at.start('none'); r = await type(LONG); ok(r.over && /^✓?\s*Right/.test(r.t) && await at.clean(r), `${name}: without the option it is right, as before`, r.t);
  await at.start('fails'); r = await type(LONG); ok(r.over && /^✓?\s*Right/.test(r.t), `${name}: a function that fails stops nobody`, r.t);
  await at.start('text'); r = await type(LONG); ok(free(r, LONG, 'Cancel <Vj − V₀> first.'), `${name}: a unit's own text, as text`, r.t);
  await at.start('temp'); await page.evaluate(() => { window.__got.length = 0; }); r = await type('x = t₂*T2²÷(T2 × T2 − 0)/T3'); const g = await page.evaluate(() => window.__got.splice(0)); ok(r.t === NOTE && g.length === 1 && g[0] === 'T2*T2^2÷(T2*T2 − 0)/T3', `${name}: the function gets the text after "=", normalised, once`, JSON.stringify(g));
  await type('5'); await type('T2/('); ok(!(await page.evaluate(() => window.__got.length)), `${name}: a wrong or unreadable formula is not asked about`);
}
try {
  { const names = ['eff', 'wake', 'share', 'tsfc', 'none', 'text', 'fails', 'temp'], { ctx, page, errs } = await open('k3-watch.html?mute', `window.LESSON = { id: 'unf', v: 2, title: 'x', tag: 'x', chapters: ['A'], steps: Object.values(${ASKS}).map(ask => ({ ch: 0, say: 'A formula.', ask })), recap: ['x'], sources: ['x'] };`);
    await page.waitForFunction(() => window.__lesson);
    const c = await page.evaluate(() => { const C = LP.countVar || (() => -1), n = LP.normFormula; return [[C('(Vj-V0)*V0/(0.5*(Vj-V0)*(Vj+V0))', 'Vj'), 3], [C('(Vj-V0)*V0/(0.5*(Vj-V0)*(Vj+V0))', 'V0'), 4], [C('Vj+V', 'V'), 1], [C('kPa*k/kH', 'k'), 1], [C('V02+V0+V0a', 'V0'), 1], [C('2V0−vj÷VJ – Vj**2', 'Vj'), 3], [C(n('V₀²×2V₀'), 'V₀'), 2], [C('m/M', 'm'), 2], [C('m/M', 'm', { m: [1, 2], M: [1, 2] }), 1], [C('r2V2', 'V2'), 1], [C('ṁ+m', 'm'), 1], [C('kH*H', 'H'), 1], [C('ta1+a1', 'a1'), 1], [C('', 'V'), 0]].map(([a, b], i) => a === b ? '' : `${i}: ${a}, not ${b}`).filter(Boolean); });
    ok(!c.length, 'LP.countVar counts whole names', c.join(' · '));
    await place('Watch', page, { more: '', first: true,   /* Watch offers the worked solution after one miss (kit/lesson/test/rules.mjs) */
       sol: '.ask [data-t=sol]', opened: () => page.evaluate(() => /^✓?\s*Worked solution/.test(document.querySelector('.ask .fb').textContent.trim())), box: '#numIn', form: '.ask form', fb: '.ask .fb', clean: (r, offered) => /^✓?\s*Right\./.test(r.t) && (offered || page.evaluate(() => document.querySelector('.ask [data-t=sol]').hidden)),   /* Watch counts nothing: two misses show as the offer */
     
      start: async q => { await page.reload(); await page.waitForFunction(() => window.__lesson); await page.evaluate(i => window.__lesson.go(i), names.indexOf(q)); await page.waitForSelector('#numIn'); } });
    ok(!errs.length, 'Watch: no page errors', errs.join(' | ')); await ctx.close(); }
  for (const [name, how] of [['first line given', 'window.play(p, 1, { guided: 1, seen: ["m:x"] })'], ['on your own', 'window.play(p, 2)'], ['check', 'window.check(p)'],
    ['Review', 'window.play(p, 2, { mastered: true, streak: 3, box: 1, due: Date.now() - 1e6 }); JetPractice.review(document.getElementById("p"))'], ['exam', 'JetSkills["j.form"].depth = true; window.play(p, 2)']]) {
    const { ctx, page, errs } = await open('j-practice.html'), start = q => page.evaluate(([src, q, how]) => { const A = eval(src); delete JetSkills['j.form'].depth; delete JetSkills['j.form'].unfinished; const p = () => ({ ...A[q] }); new Function('p', how)(p); }, [ASKS, q, how]);
    await place(name, page, { more: ' A worked solution is available below.', sol: '.item [data-t=sol]', opened: () => page.evaluate(() => !document.querySelector('.item .solution').hidden && !JetPractice.skill('j.form').clean), box: 'form.final input', form: 'form.final', fb: '.item .fb', start, clean: r => /^Right on the first try/.test(r.t) });
    if (name === 'on your own') { const via = async (skill, item) => { await start('none'); await page.evaluate(([src, s, i]) => { const A = eval(src); JetSkills['j.form'].unfinished = s ? A.eff.unfinished : undefined; window.play(() => ({ ...A.none, ...(i === null ? {} : { unfinished: i }) }), 2); }, [ASKS, skill, item]); await page.fill('form.final input', LONG); await page.press('form.final input', 'Enter'); await page.waitForTimeout(40); return page.$eval('.item .fb', e => e.textContent.trim()); };
      ok(await via(true, null) === NOTE, "the skill's option holds for its items"); ok(/^Right/.test(await via(true, false)), 'an item can turn it off'); }
    ok(!errs.length, `${name}: no page errors`, errs.join(' | ')); await ctx.close(); }
} catch (e) { ok(false, 'the test stopped', e.stack); } finally { await browser.close(); srv.close(); }
console.log(`unfinished: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
