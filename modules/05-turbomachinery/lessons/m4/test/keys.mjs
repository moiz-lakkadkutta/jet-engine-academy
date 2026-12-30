// m4 formula questions on the BUILT page: every formula can be entered with the page's own symbol keys and plain letters, as the
// page says ("Plain letters work too"), and is accepted; every named mistake gets its own reply.
// A symbol with no key is typed by its plain name, reported, and fails.
//   node tools/build-units.mjs m4 && node modules/05-turbomachinery/lessons/m4/test/keys.mjs [--width 390] [--page file]
import { chromium } from './serve.mjs';
const opt = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const W = +opt('--width', 390), PAGE = opt('--page', new URL('../../../units/m4.html', import.meta.url).pathname);
const SIGN = { sqrt: '√', '*': '×', '/': '÷', '^2': '²' }, KEYED = new Proxy(SIGN, { get: (o, t) => o[t] || (/^[A-Za-z]+\d+$/.test(t) ? t.replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]) : undefined) });   // T25 has the key T₂₅
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; }, noKey = new Set();
const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: W, height: W < 1024 ? 844 : 800 }, hasTouch: W < 1024 })).newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(`file://${PAGE}?mute=1`); await p.waitForFunction(() => window.JetSkills && window.JetSkills['m4.derive']);
const forms = await p.evaluate(() => { const m = new Map(); for (let i = 0; i < 600; i++) { const q = JetSkills['m4.derive'].gen(Math.random); m.set(q.expr + q.ctx, q); } window.__forms = [...m.values()]; return window.__forms.map(q => ({ expr: q.expr, traps: q.traps })); });
const strange = new Set(), foreign = async () => [...strange].join(' ');
const send = async (root, src) => { const box = p.locator(`${root} form.formula input`).first(); await box.click(); await box.fill(''); (await p.$$eval(`${root} .symkeys [data-sym]`, a => a.map(e => e.dataset.sym))).filter(k => /[ωβθφψ]|\d[₀-₉]/.test(k)).forEach(k => strange.add(k));
  for (const t of src.replace(/ /g, '').match(/\^2|[a-zA-Z_]+\d*|[\d.]+|./g)) { const key = KEYED[t] || t, el = p.locator(`${root} .symkeys [data-sym="${key}"]`); if (!/^[\d.+-]/.test(t) && await el.count()) await el.first().click(); else { if (!/^[\d.+-]/.test(t)) noKey.add(key); await p.keyboard.type(t); } }
  const typed = await box.inputValue(); await p.locator(`${root} form.formula button[type=submit]`).first().click(); await p.waitForTimeout(120);
  return { typed, right: await p.evaluate(r => !!document.querySelector(r + ' .go:not([hidden])'), root), fb: await p.evaluate(r => { const f = [...document.querySelectorAll(r + ' .fb')].pop(); return f ? f.innerText.trim() : ''; }, root) }; };
await p.evaluate(() => { location.hash = '#practise'; }); await p.waitForTimeout(900);
const show = i => p.evaluate(i => { JetSkills['m4.derive'].gen = () => ({ ...window.__forms[i] }); JetPractice.check(document.querySelector('#practise .mount'), ['m4.derive']); }, i);
for (let i = 0; i < forms.length; i++) { await show(i); const r = await send('#practise .mount', forms[i].expr); ok(r.right, `formula ${i + 1}: ${r.typed}${r.right ? '' : ' | NOT accepted: ' + r.fb}`);
  const miss = []; for (const [t, m] of forms[i].traps) { await show(i); const z = await send('#practise .mount', t); if (z.right || !z.fb.replace(/\s+/g, ' ').includes(m.replace(/\s+/g, ' '))) miss.push(`${z.typed}: "${z.fb.slice(0, 90)}"`); } ok(!miss.length, `formula ${i + 1}: ${forms[i].traps.length} mistakes each get their reply ${miss.join('; ')}`); }
const ask = await p.evaluate(() => window.LESSON.steps.findIndex(s => s.ask && s.ask.expr));
await p.evaluate(() => { location.hash = '#watch'; }); await p.waitForFunction(() => window.__lesson); await p.waitForTimeout(600); await p.evaluate(i => window.__lesson.go(i), ask); await p.waitForTimeout(1200);
{ const r = await send('.ask', await p.evaluate(i => window.LESSON.steps[i].ask.expr, ask)); ok(r.right, `Watch step ${ask + 1}: ${r.typed}${r.right ? '' : ' | ' + r.fb}`); }
ok(forms.length === 13, `${forms.length} practice formulas tried`); ok(!errs.length, 'no page errors ' + errs.join('; '));
ok(!noKey.size, 'every symbol has its own key'); ok(!(await foreign()).length, 'no key has another lesson’s name (ω, tan β₁, T2₅): ' + await foreign());
console.log(`REPORT no key, typed as letters: ${[...noKey].join(' ') || 'none'}`);
await b.close(); console.log(`m4 keys (${W}, built): ${fails ? fails + ' failed' : 'all passed'}`); process.exit(fails ? 1 : 0);
