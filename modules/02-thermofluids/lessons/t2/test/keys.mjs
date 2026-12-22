#!/usr/bin/env node
/* t2's formula keys (formula.js) and the 3-figure rule, by keyboard, on the authored pages and on the built page:
     node modules/02-thermofluids/lessons/t2/test/keys.mjs      (QA_VIEWPORT=390|1280 for one width)
   (a) the Watch's formula question and the formula skill show the question's own symbols and signs only, each key named, none
       wider than the card; the whole answer can be typed with Tab and Enter on the keys;
   (b) small letters in a right formula are read; in a wrong one the reply is free or names the mistake;
   (c) the Watch and the design task take every right answer given to 3 figures; 2 figures get a free reminder. */
import { chromium, serve, UNIT } from './serve.mjs';
import { buildUnit } from '../../../../../tools/build-units.mjs';
let fails = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('FAIL ' + m); } };
const PAGE = 'modules/02-thermofluids/units/t2.html', built = buildUnit(UNIT.replace(/\/$/, '')), html = built.html || built, { srv, BASE } = await serve(), b = await chromium.launch();
/* the nine formulas of the skill, any of which can come first: what is asked, a word of its text, its symbols in order, its keys */
const FIRST = [['W', /./, 'Qh Th Tc', 'Qh × ( Th − Tc ) ÷ Th'], ['T₂', /./, 'T₁ p₁ p₂ cp R', 'T₁ × ( p₂ ÷ p₁ ) ^ ( R ÷ cp )'], ['S', /wall/, 'Q Th Tc', 'Q ÷ Tc − Q ÷ Th'], ['T₁', /./, 'T₂ p₁ p₂ cp R', 'T₂ × ( p₁ ÷ p₂ ) ^ ( R ÷ cp )'], ['Th', /./, 'W Qh Tc', 'Tc × Qh ÷ ( Qh − W )'], ['Lost', /./, 'T₀ cp R T₁ T₂ p₁ p₂', 'T₀ × ( cp × ln( T₂ ÷ T₁ ) − R × ln( p₂ ÷ p₁ ) )'], ['p₂', /./, 'p₁ T₁ T₂ cp R', 'p₁ × ( T₂ ÷ T₁ ) ^ ( cp ÷ R )'], ['Qc', /./, 'Qh Th Tc', 'Qh × Tc ÷ Th'], ['S', /mix/, 'cp T₁ Tm T₂', 'cp × ln( Tm ÷ T₁ ) − cp × ln( T₂ ÷ Tm )']];
const OLD = /[ωθαβφπ²√]|Δh/, SIZE = { 390: 844, 1280: 800 };
try { for (const width of [390, 1280].filter(w => !process.env.QA_VIEWPORT || +process.env.QA_VIEWPORT === w)) for (const kind of ['authored', 'built']) {
  const where = `${kind} page at ${width}`, ctx = await b.newContext({ viewport: { width, height: SIZE[width] } }), p = await ctx.newPage(), errors = []; p.on('pageerror', e => errors.push(e.message));
  await ctx.route(u => !u.href.startsWith(BASE), r => r.abort()); await ctx.route(u => u.href.startsWith(BASE + PAGE), r => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html }));
  const keys = root => p.$$eval(root + ' .symkeys button', a => a.map(e => { const r = e.getBoundingClientRect(), q = e.closest('.ask,.item').getBoundingClientRect(); return { t: e.textContent, name: e.getAttribute('aria-label'), in: r.left >= q.left && r.right <= q.right, h: r.height }; }));
  const press = async (root, list) => { await p.focus(root + ' form.formula input'); for (const k of list) { const want = await p.$$eval(root + ' .symkeys button', (a, k) => a.findIndex(e => e.textContent === k), k); if (want < 0) return ok(false, `${where}: no ${k} key`);
    for (let i = 0; i < 40; i++) { await p.keyboard.press('Tab'); if (await p.evaluate(k => document.activeElement.matches('[data-sym]') && document.activeElement.textContent === k, k)) break; } await p.keyboard.press('Enter'); } };   // Enter on a key puts the focus back in the box
  const check = async (root, names, gas) => { const K = await keys(root), t = K.map(k => k.t), want = [...names, ...(gas ? ['ln(', '^'] : []), '+', '−', '×', '÷', '(', ')']; ok(t.join(' ') === want.join(' '), `${where}: keys are ${t.join(' ')}, want ${want.join(' ')}`); ok(K.every(k => k.name && k.in && k.h >= 36), `${where}: a key has no name, is outside the card or is small`); ok(!OLD.test(await p.innerText(root + ' .vars')), `${where}: the note still offers other symbols`); };
  /* the Watch's formula question */
  if (kind === 'authored') { await p.goto(BASE + UNIT + 'watch.html?mute#step=7'); await p.waitForFunction(() => window.__lesson); await p.waitForTimeout(500); }
  else { await p.goto(BASE + PAGE + '?mute#watch'); await p.waitForTimeout(1000); }
  const at = () => p.$eval('#count', e => +e.textContent.split('/')[0]), W = kind === 'built' ? '.u-lesson .ask' : '.ask';
  const go = async to => { for (let i = 0; i < 40 && await at() < to; i++) { const s = await at(); await p.waitForTimeout(250); if (await p.locator(W + ' .choices button').first().isVisible().catch(() => false) && !await p.locator(W + ' .go').isVisible()) await p.locator(W + ' .choices button').nth({ 2: 2, 5: 0 }[s]).click(); if (await p.locator(W + ' .go').isVisible().catch(() => false)) await p.locator(W + ' .go').click(); else await p.click('#next'); await p.waitForTimeout(250); } await p.waitForTimeout(400); };
  await go(7); ok(await at() === 7, `${where}: step 7 reached`); await check(W, ['Th', 'Tc'], false);
  await p.fill(W + ' input', 'th/tc'); await p.keyboard.press('Enter'); ok(/share cannot be more than 1|capital T/.test(await p.innerText(W + ' .fb')), `${where}: small letters in a wrong formula: ${await p.innerText(W + ' .fb')}`);
  await p.fill(W + ' input', '1'); await press(W, ['−', 'Tc', '÷', 'Th']); ok(await p.inputValue(W + ' input') === '1−Tc÷Th', `${where}: typed with the keys: ${await p.inputValue(W + ' input')}`); await p.keyboard.press('Enter'); await p.waitForTimeout(250); ok(/^\W*Right/.test(await p.innerText(W + ' .fb')), `${where}: the formula typed with the keys is right`);
  /* its number questions, to 3 and to 2 figures */
  for (const [s, three, two] of [[8, '3.87', '3.9'], [12, '11.7', '12']]) { await p.locator(W + ' .go').click(); await p.waitForTimeout(400); await go(s); await p.fill(W + ' input', two); await p.keyboard.press('Enter'); await p.waitForTimeout(150); ok(!await p.locator(W + ' .go').isVisible(), `${where}: step ${s} takes ${two}`); if (s === 8) ok(/not marked wrong/.test(await p.innerText(W + ' .fb')), `${where}: step 8, ${two} costs something`); await p.fill(W + ' input', three); await p.keyboard.press('Enter'); await p.waitForTimeout(250); ok(/Right/.test(await p.innerText(W + ' .fb')), `${where}: step ${s} refuses ${three}`); }
  /* the formula skill, and every set of symbols in it */
  if (kind === 'authored') { await p.goto(BASE + UNIT + 'index.html'); await p.waitForTimeout(400); } else { await p.goto(BASE + PAGE + '?mute#practise'); await p.reload(); await p.waitForTimeout(900); }
  await p.evaluate(() => JetPractice.ladder(document.querySelector('#practise .mount'), ['t2.derive'], { next: () => ({ href: '#do', label: 'x' }) })); await p.waitForTimeout(400);
  const I = '#practise .item', ask = (await p.innerText(I + ' form.formula label')).trim(), text = await p.innerText(I + ' .ctx'), [names, list] = FIRST.find(([a, t]) => ask.startsWith(a) && t.test(text)).slice(2).map(x => x.split(' '));
  await check(I, names, names.includes('R') || names.includes('cp')); await press(I, list); await p.keyboard.press('Enter'); await p.waitForTimeout(200); ok(/Right/.test(await p.innerText(I + ' .fb')), `${where}: ${ask} typed with the keys: ${await p.innerText(I + ' .fb')}`);
  const G = await p.evaluate(() => { const v = { cp: [900, 1200], R: [280, 300], T1: [280, 320], T2: [350, 700], p1: [90, 110], p2: [130, 200], T0: [270, 305] }, d = document.createElement('div'), m = (s, e) => { try { return LP.formulaMatch(s, e, v); } catch (x) { return x.message; } }; d.innerHTML = LP.formulaHelp(v);
    return { keys: [...d.querySelectorAll('button')].map(b => b.textContent).join(' '), ln: m('T₀×(cp×ln(T₂÷T₁)−R×ln(p₂÷p₁))', 'T0*(cp*ln(T2/T1) - R*ln(p2/p1))'), small: m('t1*(p2/p1)^(R/cp)', 'T1*(p2/p1)^(R/cp)'), wrong: m('t1*(p1/p2)^(R/cp)', 'T1*(p2/p1)^(R/cp)'), hint: JetSkills['t2.derive'].formulaHint('t1*(p1/p2)^(R/cp)') }; });
  ok(G.keys === 'cp R T₁ T₂ p₁ p₂ T₀ ln( ^ + − × ÷ ( )', `${where}: keys for a gas: ${G.keys}`); ok(G.ln === true && G.small === true, `${where}: a right formula with ln or small letters: ${G.ln}, ${G.small}`); ok(G.wrong !== true && /capital T/.test(G.hint), `${where}: a wrong formula with small letters asks for a capital T`);
  /* the design task's hand boxes, to 3 figures and to 2; its steps are headings */
  if (kind === 'authored') await p.locator('#do .mount button').click(); else { await p.goto(BASE + PAGE + '?mute#do'); await p.reload(); await p.waitForTimeout(900); if (!await p.locator('#dpred').count()) await p.locator('#do .mount button').click(); }
  const put = async (id, v) => { await p.fill('#' + id, v); await p.keyboard.press('Enter'); await p.waitForTimeout(150); };
  await put('dpred', '700'); await put('dheat', '115'); ok(/Right/.test(await p.innerText('#dheatfb')), `${where}: the heat, 114.8, given as 115`);
  await put('dwork', '68'); ok(/Give 3 figures. Not counted/.test(await p.innerText('#dworkfb')), `${where}: the work given as 68: ${await p.innerText('#dworkfb')}`); await put('dwork', '67.5'); ok(/Right/.test(await p.innerText('#dworkfb')), `${where}: the work given as 67.5`);
  await put('dans', '480'); const H = await p.$$eval('#do h3', a => a.filter(e => e.getClientRects().length).map(e => e.textContent)); ok(H.length === 4, `${where}: the design task’s headings: ${H.join(' / ')}`);
  /* the answer to 2 figures is a free reminder in both hand boxes, whatever the prediction */
  if (kind === 'authored') for (const v of [320, 400, 440, 480, 520, 544, 576, 600, 650, 700, 760]) { await p.goto(BASE + UNIT + 'index.html'); await p.reload(); await p.locator('#do .mount button').click(); await put('dpred', String(v));
    const t = await p.evaluate(v => { const own = Math.abs(v - T2.Tbest) < T2.STEP, H = T2.handBoiler(T2.handAt(own ? v + 2 * T2.STEP : v)); return [H.heat.v, H.work.v]; }, v), two = x => String(+x.toPrecision(2)), exact = (id, x) => put(id, x.toFixed(2));
    for (const [id, x] of [['dheat', t[0]], ['dwork', t[1]]]) { await put(id, two(x)); ok(/^Right|Not counted as wrong/.test(await p.innerText(`#${id}fb`)), `${where}: predicted ${v} K, ${id}: ${two(x)} for ${x.toFixed(1)}: ${await p.innerText(`#${id}fb`)}`); if (await p.isEnabled('#' + id)) await exact(id, x); } }
  ok(!errors.length, `${where}: page errors: ${errors.join('; ')}`); await ctx.close();
}} catch (e) { fails++; console.log('FAIL (the test threw) ' + String(e.message).split('\n')[0]); }
await b.close(); srv.close(); console.log(fails ? `t2 keys: ${fails} failed of ${n}` : `t2 keys: all ${n} passed`); process.exit(fails ? 1 : 0);
